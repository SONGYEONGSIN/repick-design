"use client";

import { Quote, ShieldCheck, Users } from "lucide-react";
import { Reveal } from "./Reveal";

// Each quote cites the exact days/payout our pure pad model produces at that
// zone's fixed coordinates (see data.ts), so the numbers below match what
// the device itself would show a visitor who dragged to that same spot.
const testimonials = [
  {
    name: "Jordan M.",
    role: "Dragged to Max Value",
    quote:
      "I left the puck near full price with zero rush. 40 days and $822 net — slower, but nobody talked me down.",
  },
  {
    name: "Priya R.",
    role: "Dragged to Balanced",
    quote:
      "Center of the pad felt honest: 24 days, $690 net. I didn't need a spreadsheet to see the trade-off.",
  },
  {
    name: "Theo B.",
    role: "Dragged to Quick Flip",
    quote:
      "Pushed all the way to the corner because I was moving that week. 12 days, $563 net, gone before the weekend.",
  },
];

const stats = [
  { label: "Camera listings re-priced this way", value: "1,840" },
  { label: "Average pad adjustments per visit", value: "6" },
  { label: "Verified sellers on repick", value: "2,380" },
];

export function SocialProof() {
  return (
    <section id="members" className="border-t border-white/10 bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[640px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
              Social proof
            </p>
            <h2 className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-white">
              Sellers who dragged before they listed
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[13px] font-semibold text-white/80">
            <Users className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
            <span className="tabular-nums">12,400+</span> pad sessions this
            month
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <Reveal key={item.name} delay={index * 0.07}>
              <figure className="flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-[#121216] p-6">
                <Quote className="h-5 w-5 text-[#A3E635]" aria-hidden="true" />
                <blockquote className="max-w-[260px] text-[15px] leading-[1.6] text-white/70">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <span>
                    <span className="block text-[13px] font-semibold text-white">
                      {item.name}
                    </span>
                    <span className="block text-[12px] text-white/60">
                      {item.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 border-t border-white/10 pt-10 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[#A3E635]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[20px] font-extrabold tabular-nums tracking-[-0.02em] text-white">
                  {stat.value}
                </p>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/60">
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
