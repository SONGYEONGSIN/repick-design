"use client";

import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";
import { STATS, TESTIMONIALS } from "./data";
import { BORDER, INK, MUTED, PROSE_400 } from "./tokens";

export function SocialProof() {
  return (
    <section id="proof" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <h2 className="sr-only">Results from buyers and sellers</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {STATS.map((row) => (
              <div key={row.label} className="rounded-2xl border p-5 text-center" style={{ borderColor: BORDER }}>
                <p
                  style={{ color: INK }}
                  className="[font-family:var(--font-display-grotesk)] text-[28px] font-bold tabular-nums tracking-[-0.02em]"
                >
                  {row.value}
                </p>
                <p className="mt-1 text-[13px] font-normal leading-[1.4]" style={{ color: MUTED }}>
                  {row.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.06} className="min-w-0">
              <figure className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border p-5" style={{ borderColor: BORDER }}>
                <Quote className="h-5 w-5" aria-hidden="true" style={{ color: "#A1A1AA" }} />
                <blockquote className={`${PROSE_400} text-[14px] font-normal leading-[1.6]`} style={{ color: INK }}>
                  {t.quote}
                </blockquote>
                <figcaption className="text-[12px] font-semibold" style={{ color: MUTED }}>
                  {t.name} <span className="font-normal">&middot; {t.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
