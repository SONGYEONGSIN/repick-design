import { ArrowRight } from "lucide-react";
import { bestValueAmong, discountPct, formatCurrency } from "./data";
import { Reveal } from "./reveal";
import { BTN_GHOST, BTN_PRIMARY, EYEBROW, H2, H2_STYLE, PROSE } from "./ui";

export function ClosingCta({ checkedIds }: { checkedIds: string[] }) {
  const { listing, score } = bestValueAmong(checkedIds);
  const discount = discountPct(listing);

  return (
    <section className="border-t border-zinc-900 px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-4xl text-center">
        <Reveal>
          <p className={EYEBROW}>Ready when you are</p>
          <h2 className={`mx-auto mt-4 max-w-2xl ${H2}`} style={H2_STYLE}>
            {listing.title} is still winning your table.
          </h2>
          {/* This line is read straight off the same checked set the comparison table above
              used — not a separate fixed number. Uncheck the winner above and this sentence
              changes before you scroll back down to check it. */}
          <p className={`tabular-nums mx-auto mt-5 ${PROSE}`}>
            At {formatCurrency(listing.price)} against a {formatCurrency(listing.retail)} retail
            price, it clears {discount}% off and scores {score} out of 100 on value among the
            listings you currently have checked.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="#compare" className={BTN_PRIMARY}>
              Get {listing.title}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a href="#picks" className={BTN_GHOST}>
              Review all five listings
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
