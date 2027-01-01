"use client";

import { useId, useState } from "react";
import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";
import { ACCENT, ACCENT_TEXT, BORDER, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_LG, PROSE_MD, SURFACE } from "./tokens";

interface ProofCategory {
  id: string;
  label: string;
  daysToSell: number;
  repeatBuyerRate: number;
  disputeRate: number;
  quote: string;
  person: string;
}

// Fixed, hand-set figures -- independent of the radar above. This is a second, distinct
// manipulation (category -> stat set + quote), not just decoration on top of the same state.
const PROOF_CATEGORIES: ProofCategory[] = [
  {
    id: "outerwear",
    label: "Outerwear",
    daysToSell: 4,
    repeatBuyerRate: 34,
    disputeRate: 1,
    quote:
      "The grade matched exactly what I found in the box. I stopped getting 'is this really condition B?' messages entirely.",
    person: "Jae-won L., bought 6 jackets",
  },
  {
    id: "tech",
    label: "Tech",
    daysToSell: 6,
    repeatBuyerRate: 41,
    disputeRate: 1,
    quote:
      "Someone actually tested the shutter speeds before I paid. That's the line that made me trust a camera I'd never held.",
    person: "Devon K., bought 3 cameras",
  },
  {
    id: "footwear",
    label: "Footwear",
    daysToSell: 5,
    repeatBuyerRate: 29,
    disputeRate: 2,
    quote:
      "I used to lowball every secondhand listing out of worry. The match score and grade removed that guesswork.",
    person: "Priya T., bought 9 pairs",
  },
];

export function SocialProof() {
  const [activeId, setActiveId] = useState(PROOF_CATEGORIES[0].id);
  const groupLabelId = useId();
  const active = PROOF_CATEGORIES.find((c) => c.id === activeId) ?? PROOF_CATEGORIES[0];

  return (
    <section id="stories" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-28" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TEXT, letterSpacing: "0.28em" }}>
            Buyer stories
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"
            style={{ fontFamily: "var(--font-display-grotesk)", color: FG }}
          >
            The same grading, category by category.
          </h2>
          <p id={groupLabelId} className={`mt-4 ${PROSE_MD} text-base font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Pick a category to see what AI verification actually changes for buyers who shop it.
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
                    color: selected ? ON_ACCENT_TEXT : MUTED,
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
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {active.daysToSell}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED }}>
                  Repeat-buyer rate
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {active.repeatBuyerRate}%
                </dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED }}>
                  Condition disputes
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {active.disputeRate}%
                </dd>
              </div>
            </dl>

            <figure
              className="flex flex-col justify-center gap-3 border-t pt-6 sm:border-t-0 sm:border-l sm:pt-0"
              style={{ borderColor: BORDER }}
            >
              <blockquote className="sm:pl-6">
                <Quote className="size-5" style={{ color: ACCENT_TEXT }} aria-hidden="true" />
                <p className={`mt-2 ${PROSE_LG} text-lg font-normal leading-[1.6]`} style={{ color: FG }}>
                  {active.quote}
                </p>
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
