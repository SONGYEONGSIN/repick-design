"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Reveal } from "./reveal";

const TESTIMONIALS = [
  {
    quote:
      "I set the dial to Rush for a work trip and watched the Ship stage drop from two days to under twelve hours. The price went up nine dollars, not forty.",
    name: "Mina T.",
    role: "Buyer, Chicago",
  },
  {
    quote:
      "Insured shipping added a Protect stage I could actually see on the timeline, not just a checkbox fee buried at checkout.",
    name: "Aaron K.",
    role: "Buyer, Austin",
  },
  {
    quote:
      "The grade on my jacket matched what showed up in the box, down to the zipper note. That's the first resale listing that's ever undersold itself.",
    name: "Priya D.",
    role: "Seller, Portland",
  },
] as const;

const STATS = [
  { label: "Items inspected", value: "32,480" },
  { label: "Average rating", value: "4.8/5" },
  { label: "On-time arrivals", value: "98%" },
] as const;

export function SocialProof() {
  const [index, setIndex] = useState(0);
  const testimonial = TESTIMONIALS[index];

  function go(delta: number) {
    setIndex((prev) => (prev + delta + TESTIMONIALS.length) % TESTIMONIALS.length);
  }

  return (
    <section className="bg-[#0b0b0f] px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <h2 className="sr-only">What people say about the dispatch plan</h2>
        <Reveal>
          <div className="grid gap-8 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold tabular-nums text-zinc-50">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-normal text-zinc-400" style={{ letterSpacing: "0.12em" }}>
                  {stat.label.toUpperCase()}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mt-10 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
            <Quote className="h-5 w-5 text-[#6690ff]" aria-hidden="true" />
            <p aria-live="polite" className="mt-3 font-normal leading-[1.6] text-zinc-200" style={{ fontSize: "16px" }}>
              &ldquo;{testimonial.quote}&rdquo;
            </p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-xs font-normal text-zinc-400">
                <span className="font-semibold text-zinc-300">{testimonial.name}</span> ·{" "}
                {testimonial.role}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() => go(-1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => go(1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
