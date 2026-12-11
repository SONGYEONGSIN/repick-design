"use client";

import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";

const STATS = [
  { value: "12,400+", label: "ITEMS INSPECTED BEFORE LISTING" },
  { value: "1 in 3", label: "LISTINGS GRADED DOWN FROM THE SELLER'S CLAIM" },
  { value: "3.1 days", label: "AVERAGE INSPECTION TURNAROUND" },
] as const;

const QUOTES = [
  {
    key: "buyer",
    quote:
      "I dragged the slider on a jacket just like this one before buying mine — found the same thing, a tier down, already priced for it.",
    name: "Priya N.",
    role: "Buyer, Chicago",
  },
  {
    key: "seller",
    quote:
      "repick's inspection photo matched my own listing almost exactly. Knowing that happens before every sale is why I keep selling here.",
    name: "Marcus T.",
    role: "Seller, Portland",
  },
] as const;

export function SocialProof() {
  return (
    <section className="bg-[#0B0B0F] px-4 py-24 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#B6A6F0]">TRUSTED BOTH WAYS</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl lg:text-4xl">
            Verification both sides can rely on.
          </h2>
        </Reveal>

        <Reveal delay={0.05}>
          <dl className="mt-10 grid grid-cols-1 gap-5 border-t border-white/10 pt-8 sm:grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="tabular-nums text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl">
                  {stat.value}
                </dt>
                <dd className="mt-1.5 text-[11px] font-semibold leading-snug tracking-[0.12em] text-[#A1A1AA]">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {QUOTES.map((q, i) => (
            <Reveal key={q.key} delay={i * 0.08} className="h-full">
              <figure className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-[#13121a] p-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -top-2 select-none text-[80px] font-extrabold leading-none"
                  style={{ color: "#6B6B78" }}
                >
                  &rdquo;
                </span>
                <Quote aria-hidden="true" className="h-5 w-5 text-[#B6A6F0]" />
                <blockquote className="relative mt-3 max-w-[460px] text-[15px] leading-[1.6] text-[#E7E6EC]">
                  {q.quote}
                </blockquote>
                <figcaption className="mt-4 text-[13px] text-[#A1A1AA]">
                  <span className="font-semibold text-white">{q.name}</span> · {q.role}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
