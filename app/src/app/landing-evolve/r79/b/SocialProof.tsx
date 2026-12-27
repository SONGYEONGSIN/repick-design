"use client";

import { Reveal } from "./Reveal";

const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" } as const;

const STATS = [
  { value: "12,400", label: "Items rehomed" },
  { value: "4.8", label: "Avg. condition rating" },
  { value: "92%", label: "Would repurchase" },
];

const QUOTES = [
  {
    quote:
      "I typed “waterproof” looking for a jacket and the Carhartt came up first with the wax crack already noted. No surprises at the door.",
    name: "Dana R.",
    role: "Repeat buyer, 14 orders",
  },
  {
    quote:
      "The grade and the seller badge sit right next to the price. I stopped opening five tabs to cross-check condition.",
    name: "Imani O.",
    role: "First-time buyer",
  },
  {
    quote:
      "Searched “vintage” and got four real matches instantly, ranked, no filters panel to dig through.",
    name: "Marco T.",
    role: "Repeat buyer, 6 orders",
  },
];

export function SocialProof() {
  return (
    <section id="proof" className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
      <p className="text-[13px] font-semibold uppercase tracking-[0.28em] text-[#BE123C]">
        Social proof
      </p>
      <h2
        className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-4xl"
        style={DISPLAY_FONT}
      >
        Buyers who typed first, asked questions never
      </h2>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {STATS.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.06}>
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <p
                className="text-4xl font-extrabold tabular-nums text-zinc-900"
                style={DISPLAY_FONT}
              >
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
                {stat.label}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {QUOTES.map((q, index) => (
          <Reveal key={q.name} delay={index * 0.06}>
            <figure className="h-full rounded-2xl border border-zinc-200 bg-white p-6">
              <blockquote className="text-[15px] font-normal leading-[1.6] text-zinc-700">
                &ldquo;{q.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-zinc-900">
                {q.name}
                <span className="font-normal text-zinc-600"> — {q.role}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
