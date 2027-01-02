"use client";

import { Quote, ShieldCheck, Star, Users } from "lucide-react";
import { Reveal } from "./Reveal";

const testimonials = [
  {
    name: "Jordan M.",
    role: "Bought the Arc'teryx Beta AR Shell",
    quote:
      "I pinned the two shells I was torn between and the resale-value row made the call for me. Zero regret two winters in.",
  },
  {
    name: "Priya R.",
    role: "Bought the Coach Rogue 25 Leather Bag",
    quote:
      "Seeing verified-seller side by side next to price stopped me from chasing the cheaper, unverified listing.",
  },
  {
    name: "Theo B.",
    role: "Bought the Nike Air Pegasus '83",
    quote:
      "The condition grade and the match percentage lined up exactly with the pair that arrived. No surprises.",
  },
];

const stats = [
  { label: "Items authenticated", value: "41,200" },
  { label: "Average match accuracy", value: "94%" },
  { label: "Verified sellers", value: "2,380" },
];

export function SocialProof() {
  return (
    <section id="members" className="bg-white py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[640px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
              Social proof
            </p>
            <h2 className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
              Buyers who compared before they bought
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E7E7E5] px-4 py-2 text-[13px] font-semibold text-[#0B0D10]">
            <Users className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
            <span className="tabular-nums">12,400+</span> comparisons run this
            month
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.07}>
              <figure className="flex h-full flex-col gap-4 rounded-3xl border border-[#E7E7E5] bg-[#FAFAFA] p-6">
                <Quote className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                <blockquote className="text-[15px] leading-[1.6] text-[#3A3F45]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto flex items-center justify-between gap-3 border-t border-[#E7E7E5] pt-4">
                  <span>
                    <span className="block text-[13px] font-semibold text-[#0B0D10]">
                      {item.name}
                    </span>
                    <span className="block text-[12px] text-[#5B6168]">
                      {item.role}
                    </span>
                  </span>
                  <span
                    className="flex items-center gap-0.5 text-[#0369A1]"
                    aria-label="Rated 5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 border-t border-[#E7E7E5] pt-10 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF6FC] text-[#0369A1]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[20px] font-extrabold tabular-nums tracking-[-0.02em] text-[#0B0D10]">
                  {stat.value}
                </p>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5B6168]">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
