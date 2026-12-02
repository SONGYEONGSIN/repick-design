"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import type { Persona } from "../copy";
import { SOCIAL_COPY, TESTIMONIALS } from "../copy";
import { Reveal } from "./Reveal";

export function SocialProof({ persona }: { persona: Persona }) {
  const copy = SOCIAL_COPY[persona];
  const quotes = TESTIMONIALS[persona];
  const [index, setIndex] = useState(0);

  // Carousel position is local UI state, independent of the persona switch —
  // but it resets to 0 whenever the testimonial SET changes, so flipping the
  // toggle never leaves you looking at an out-of-context leftover position.
  useEffect(() => {
    setIndex(0);
  }, [persona]);

  const current = quotes[index];
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + quotes.length) % quotes.length);

  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-amber-700">{copy.eyebrow}</p>
          <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl lg:text-4xl">
            {copy.heading}
          </h2>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-10 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-10">
            <Quote aria-hidden="true" className="h-7 w-7 text-amber-600" />
            <p className="mt-4 max-w-[550px] text-lg leading-[1.6] text-zinc-900 sm:text-xl">
              &ldquo;{current.quote}&rdquo;
            </p>
            <p className="mt-5 text-sm">
              <span className="font-semibold text-zinc-900">{current.name}</span>
              <span className="text-zinc-500"> — {current.role}</span>
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5 pl-1">
                {quotes.map((q, i) => (
                  <button
                    key={q.name}
                    type="button"
                    aria-current={i === index}
                    aria-label={`Show testimonial from ${q.name}`}
                    onClick={() => setIndex(i)}
                    className={[
                      "h-2 w-2 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700",
                      i === index ? "bg-amber-600" : "bg-zinc-500",
                    ].join(" ")}
                  />
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
