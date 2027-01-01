"use client";

import { MUTED_TEXT, PROSE_430 } from "./tokens";
import { Reveal } from "./Reveal";

const STATS = [
  { stat: "18,900+", label: "diff ledgers generated this quarter" },
  { stat: "$412", label: "average discrepancy caught per listing" },
  { stat: "4.9 / 5", label: "buyer-reported accuracy rating" },
];

const QUOTES = [
  {
    quote:
      "I flipped the toggle from AI-verified to market and realized my asking price was fine. Flipping it back to the seller's own claim showed me why I almost overpaid.",
    name: "Priya N.",
    role: "Buyer, watches",
  },
  {
    quote:
      "repick's ledger flagged two missing bracelet links I genuinely forgot I'd removed. Better they caught it than a return request.",
    name: "Marcus T.",
    role: "Seller, watches",
  },
  {
    quote:
      "Every other resale app shows you a price. This one shows you the argument for the price, row by row.",
    name: "Danielle O.",
    role: "Buyer, cameras",
  },
];

export function SocialProof() {
  return (
    <section id="proof" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <h2 id="proof-heading" className="sr-only">
            Seller and buyer results
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {STATS.map((row) => (
              <div key={row.label} className="rounded-2xl border p-5 text-center" style={{ borderColor: "#E4DFD4" }}>
                <p
                  className="text-[28px] font-extrabold tabular-nums tracking-[-0.02em] text-[#15140F] [font-family:var(--font-display-grotesk)]"
                >
                  {row.stat}
                </p>
                <p className={`mt-1 text-[13px] font-normal ${MUTED_TEXT}`}>{row.label}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {QUOTES.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.06} className="min-w-0">
              <figure className="flex h-full min-w-0 flex-col justify-between rounded-2xl border p-5" style={{ borderColor: "#E4DFD4" }}>
                <blockquote className={`${PROSE_430} text-[14px] font-normal leading-[1.6] text-[#15140F]`}>
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className={`mt-4 text-[12px] font-semibold ${MUTED_TEXT}`}>
                  {t.name} <span className="font-normal">&middot; {t.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
