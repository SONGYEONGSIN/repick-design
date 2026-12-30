"use client";

import { useId, useState } from "react";
import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";
import { ACCENT, ACCENT_TINT, BORDER, FOCUS_RING, MUTED, PROSE_LG, PROSE_MD, SURFACE } from "./tokens";

interface ProofCategory {
  id: string;
  label: string;
  daysToSell: number;
  payoutUplift: number;
  verifiedRate: number;
  quote: string;
  person: string;
}

// Fixed, hand-set figures — nothing derived from the reveal grid above. This panel is a second,
// independent manipulation (category -> stat set + quote), separate from the grid's accumulating
// aggregate, and satisfies the page's interaction minimum on its own.
const PROOF_CATEGORIES: ProofCategory[] = [
  {
    id: "sneakers",
    label: "Sneakers",
    daysToSell: 4,
    payoutUplift: 22,
    verifiedRate: 98,
    quote: "The grade on my listing matched what I saw in the box. Buyers stopped asking me to re-confirm condition.",
    person: "Mina R., sold 11 pairs",
  },
  {
    id: "watches",
    label: "Watches",
    daysToSell: 6,
    payoutUplift: 31,
    verifiedRate: 99,
    quote: "A horologist actually looked at the movement photos. That's the line that got my watch sold in a week.",
    person: "Devon K., sold 3 watches",
  },
  {
    id: "bags",
    label: "Bags & apparel",
    daysToSell: 5,
    payoutUplift: 18,
    verifiedRate: 97,
    quote: "I used to under-price out of worry a buyer would find a flaw I missed. The grade removed that guesswork.",
    person: "Priya T., sold 19 items",
  },
];

export function SocialProof() {
  const [activeId, setActiveId] = useState(PROOF_CATEGORIES[0].id);
  const groupLabelId = useId();
  const active = PROOF_CATEGORIES.find((c) => c.id === activeId) ?? PROOF_CATEGORIES[0];

  return (
    <section id="proof" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-28" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TINT, letterSpacing: "0.28em" }}>
            Seller stories
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            The same grading, category by category.
          </h2>
          <p id={groupLabelId} className={`mt-4 ${PROSE_MD} text-base font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Pick a category to see what verification actually changes for sellers who list it.
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <div role="group" aria-labelledby={groupLabelId} className="mt-6 flex flex-wrap gap-2">
            {PROOF_CATEGORIES.map((category) => {
              const selected = category.id === activeId;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveId(category.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
                  style={{
                    backgroundColor: selected ? ACCENT : SURFACE,
                    color: selected ? "#FFFFFF" : MUTED,
                    border: `1px solid ${selected ? ACCENT : BORDER}`,
                  }}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            aria-live="polite"
            className="mt-6 grid grid-cols-1 gap-6 rounded-2xl p-6 sm:grid-cols-[1fr_1.3fr] sm:p-8"
            style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}
          >
            <dl className="grid grid-cols-3 gap-4 sm:grid-cols-1 sm:gap-5">
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED }}>
                  Median days to sell
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-white">{active.daysToSell}</dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED }}>
                  Payout uplift vs. unverified
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-white">+{active.payoutUplift}%</dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED }}>
                  Listings verified
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-white">{active.verifiedRate}%</dd>
              </div>
            </dl>

            <figure
              className="flex flex-col justify-center gap-3 border-t pt-6 sm:border-t-0 sm:border-l sm:pt-0"
              style={{ borderColor: BORDER }}
            >
              <blockquote className="sm:pl-6">
                <Quote className="size-5" style={{ color: ACCENT_TINT }} aria-hidden="true" />
                <p className={`mt-2 ${PROSE_LG} text-lg font-normal leading-[1.6] text-white`}>{active.quote}</p>
              </blockquote>
              <figcaption className="text-sm font-semibold sm:pl-6" style={{ color: MUTED }}>
                {active.person}
              </figcaption>
            </figure>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
