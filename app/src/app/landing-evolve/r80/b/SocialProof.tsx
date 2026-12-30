"use client";

import { Quote, Star } from "lucide-react";
import { Reveal } from "./Reveal";
import { DISPLAY_FONT } from "./tokens";

interface Testimonial {
  name: string;
  initials: string;
  role: string;
  quote: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Priya N.",
    initials: "PN",
    role: "Sold a gravel bike",
    quote:
      "I picked Some wear and Needs repair just to test it — the offer still beat three other apps I'd tried that week.",
  },
  {
    name: "Marcus O.",
    initials: "MO",
    role: "Sold a commuter bike",
    quote:
      "Three taps and the number was already waiting. No photos to retake, no listing copy to write.",
  },
  {
    name: "Elena R.",
    initials: "ER",
    role: "Sold a road bike",
    quote:
      "I chose No rush and watched the offer climb once repick matched it to a buyer instead of rushing it.",
  },
];

function Avatar({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1C1C22] text-[13px] font-bold text-[#22C55E]"
    >
      {initials}
    </span>
  );
}

function StarRow() {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-[#22C55E] text-[#22C55E]" />
      ))}
    </div>
  );
}

export function SocialProof() {
  return (
    <section id="proof" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#22C55E]">
            Sellers, not scripts
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            Every grade still finds a buyer.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} className="h-full" delay={i * 0.08}>
              <figure className="flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-[#141419] p-6">
                <div className="flex items-center justify-between">
                  <Quote className="h-5 w-5 text-[#22C55E]" aria-hidden="true" />
                  <StarRow />
                  <span className="sr-only">Rated 5 out of 5</span>
                </div>
                <blockquote className="text-[15px] leading-[1.6] text-[#F5F5F7]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-3">
                  <Avatar initials={t.initials} />
                  <span className="flex flex-col">
                    <span className="text-[13px] font-semibold text-[#F5F5F7]">{t.name}</span>
                    <span className="text-[12px] text-[#A1A1AA]">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
