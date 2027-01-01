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
    role: "Sold a camera kit",
    quote:
      "I flagged the lens wear myself before the memo even asked — the price already matched what I expected to lose.",
  },
  {
    name: "Marcus O.",
    initials: "MO",
    role: "Sold a speaker pair",
    quote:
      "No listing copy to write. The memo read back every scuff I would have mentioned anyway, in its own words.",
  },
  {
    name: "Elena R.",
    initials: "ER",
    role: "Sold a drone kit",
    quote:
      "Buyers kept screenshotting the memo itself — it read like a real inspection report, not marketing copy.",
  },
];

function Avatar({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1C1C22] text-[13px] font-bold text-[#84CC16]"
    >
      {initials}
    </span>
  );
}

function StarRow() {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-[#84CC16] text-[#84CC16]" />
      ))}
    </div>
  );
}

export function SocialProof() {
  return (
    <section id="proof" className="bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#84CC16]">
            Sellers, not sales copy
          </p>
          <h2
            style={DISPLAY_FONT}
            className="mt-4 max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F5F5F7]"
          >
            The memo does the talking.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} className="h-full min-w-0" delay={i * 0.08}>
              <figure className="flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-[#141419] p-6">
                <div className="flex items-center justify-between">
                  <Quote className="h-5 w-5 text-[#84CC16]" aria-hidden="true" />
                  <StarRow />
                  <span className="sr-only">Rated 5 out of 5</span>
                </div>
                {/* Card content column ≈ ((1180-80)/3)-48 ≈ 318px at 15px
                    body -> 318/(0.44*15) ≈ 48 chars — well under the cap, a
                    short caption is expected here (tokens.proseWidthPx). */}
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
