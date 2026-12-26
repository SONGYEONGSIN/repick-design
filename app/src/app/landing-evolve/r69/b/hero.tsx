"use client";

import { ArrowRight } from "lucide-react";
import { BuyToggle } from "./buy-toggle";
import { BridgeRow } from "./bridge-row";
import { PRODUCTS } from "./data";
import { FOCUS_RING, PROSE_WIDTH_HERO } from "./tokens";

interface HeroProps {
  isResale: boolean;
  onToggle: (next: boolean) => void;
}

// Product + proof live inside the Hero component itself: the three graded picks and their bridge
// bars sit in the right-hand column of the same component as the headline, not a separate section
// below it. The right column is a connected ledger (a dashed rail joining the rows) rather than a
// generic row of three cards, so the hero has a structural choice of its own.
export function Hero({ isResale, onToggle }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-white px-4 pb-10 pt-16 sm:px-8 sm:pb-16 sm:pt-24 lg:px-14 lg:pt-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase text-[#0C7C72]" style={{ letterSpacing: "0.28em" }}>
            repick · verified outdoor gear
          </p>

          <h1
            className="mt-3 text-[#0E1412]"
            style={{
              fontFamily: "var(--font-display-wide)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.03,
              fontSize: "clamp(2.1rem, 1.1rem + 4.6vw, 4rem)",
            }}
          >
            Flip it. The price moves — the gear doesn&apos;t.
          </h1>

          <p className={`mt-4 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_WIDTH_HERO}`}>
            Every piece in the ledger already cleared repick&apos;s condition grading before it was
            priced. The switch only changes what you&apos;d pay for it.
          </p>

          <div className="mt-6">
            <BuyToggle isResale={isResale} onChange={onToggle} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#closing-cta"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0C7C72] px-5 py-2.5 text-sm font-extrabold text-white ${FOCUS_RING}`}
            >
              Open today&apos;s graded picks
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-xs font-normal text-zinc-600">
              Certificate included with every pick.
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ul className="relative space-y-3 border-l-2 border-dashed border-zinc-200 pl-4 sm:pl-5">
            {PRODUCTS.map((product) => (
              <BridgeRow key={product.id} product={product} isResale={isResale} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
