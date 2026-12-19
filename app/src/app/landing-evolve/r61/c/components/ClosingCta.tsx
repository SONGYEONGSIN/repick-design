"use client";

import { ArrowRight } from "lucide-react";
import type { Persona } from "../copy";
import { CLOSING_COPY } from "../copy";
import { Reveal } from "./Reveal";

export function ClosingCta({ persona }: { persona: Persona }) {
  const copy = CLOSING_COPY[persona];

  return (
    <section id="closing-cta" className="bg-amber-600 px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          {/* Large heading (≥24px bold) on the accent fill clears 3:1 with
              either white or dark ink — white is used here for maximum
              editorial punch. The body copy below is small text, so it uses
              dark ink: white only reaches 3.19:1 on this amber fill, which
              fails small-text AA (see gap report for the full calc). */}
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
            {copy.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[490px] text-[15px] leading-[1.6] text-zinc-900 sm:text-base">
            {copy.body}
          </p>
          <a
            href="#"
            className="mt-8 inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {copy.ctaLabel}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
