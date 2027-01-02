// The closing section. The priority order and the resulting top match are read straight from
// the same state the hero's drag stack holds -- nothing here is a second copy or a number typed
// in once and left to go stale. Reorder the chips at the top of the page, scroll down, and this
// section already agrees with the hero about what your top match is.

import { CheckCircle2 } from "lucide-react";
import type { ScoredListing, CriterionKey } from "./scoring";
import { CRITERION_LABEL } from "./scoring";
import { ACCENT_FILL, ACCENT_TEXT, BORDER_CLASS, CTA_LINE_WIDTH, FOCUS_RING, MUTED_TEXT, ON_ACCENT_FILL_TEXT, SURFACE_CLASS } from "./tokens";

interface ClosingCtaProps {
  order: CriterionKey[];
  top: ScoredListing;
}

export function ClosingCta({ order, top }: ClosingCtaProps) {
  return (
    <section aria-labelledby="closing-heading" className="px-4 py-24 sm:px-6 lg:px-10">
      <div className={`${SURFACE_CLASS} ${BORDER_CLASS} mx-auto flex max-w-[1320px] flex-col gap-8 rounded-3xl border p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="flex min-w-0 flex-col gap-4 lg:max-w-[560px]">
          <p aria-hidden="true" className={`text-[12px] font-semibold tracking-[0.12em] ${MUTED_TEXT}`}>05 / your match, carried through</p>
          <h2 id="closing-heading" className="text-[clamp(1.8rem,4.5vw,2.6rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
            Start where you left your priorities
          </h2>
          <p className={`${CTA_LINE_WIDTH} text-[15px] leading-[1.6] ${MUTED_TEXT}`}>
            This is still the order you set above -- carried all the way down, not a number fixed
            at the top of the page.
          </p>

          <ol aria-label="Your current priority order, most important first" className="flex flex-wrap gap-2">
            {order.map((key, i) => (
              <li key={key} className={`${BORDER_CLASS} flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold text-white`}>
                <span className={ACCENT_TEXT}>{i + 1}</span>
                {CRITERION_LABEL[key]}
              </li>
            ))}
          </ol>
        </div>

        <div className={`${BORDER_CLASS} flex min-w-0 flex-col gap-3 rounded-2xl border bg-[#1C1C24] p-6 lg:w-[320px]`}>
          <p role="status" aria-live="polite" className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
            <CheckCircle2 size={14} strokeWidth={2.5} aria-hidden="true" />
            Your top match right now
          </p>
          <p className="truncate text-[18px] font-extrabold text-white">{top.listing.name}</p>
          <p className="text-[14px] tabular-nums text-white">
            ${top.listing.price.toLocaleString()} <span className={MUTED_TEXT}>&middot; score {Math.round(top.score)}</span>
          </p>
          <a
            href="#catalog"
            className={`${FOCUS_RING} ${ACCENT_FILL} ${ON_ACCENT_FILL_TEXT} mt-2 inline-block rounded-full px-5 py-2.5 text-center text-[13.5px] font-semibold`}
          >
            Claim this match
          </a>
        </div>
      </div>
    </section>
  );
}
