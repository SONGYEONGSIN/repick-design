"use client";

import { Reveal } from "./reveal";

const NOTES = [
  {
    name: "Darius K.",
    context: "triaged a cycling + furniture fund",
    quote:
      "I kept flipping the frame back and forth between Consider and Buy. Watching the savings average move half a point each time is what finally convinced me it belonged in Buy.",
  },
  {
    name: "Wren A.",
    context: "triaged a mixed-category fund",
    quote:
      "Pass stopped feeling like rejecting something. It's just the bin for later — the kettle is still right there, I just moved it.",
  },
  {
    name: "Oscar T.",
    context: "triaged an electronics-heavy fund",
    quote: "Three buttons per card beat a slider for me. I could feel exactly which bin I was in.",
  },
];

export function SocialProof() {
  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="proof-heading">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#B0A4F2] uppercase">
            Notes from people who sorted one
          </p>
          <h2
            id="proof-heading"
            className="mt-4 font-[family-name:var(--font-display-grotesk)] text-[clamp(1.25rem,2vw,1.5rem)] font-bold tracking-[-0.02em] text-white"
          >
            How the bins actually felt to use
          </h2>
        </Reveal>

        <Reveal
          delay={80}
          className="mt-6 max-w-[42rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.2] font-bold tracking-[-0.02em] text-white"
        >
          &ldquo;{NOTES[0].quote}&rdquo;
        </Reveal>
        <p className="mt-4 text-sm text-[#A1A1AA]">
          — {NOTES[0].name}, {NOTES[0].context}
        </p>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {NOTES.slice(1).map((n, i) => (
            <li key={n.name} className="min-w-0">
              <Reveal
                delay={(i + 1) * 90}
                className="rounded-[8px] border border-white/10 bg-[#16161C] p-5"
              >
                <p className="max-w-[26rem] text-sm leading-[1.6] text-[#D4D4D8]">
                  &ldquo;{n.quote}&rdquo;
                </p>
                <p className="mt-3 text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">
                  {n.name} · {n.context}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
