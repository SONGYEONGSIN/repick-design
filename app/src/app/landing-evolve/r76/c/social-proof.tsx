"use client";

import { Quote } from "lucide-react";
import { TESTIMONIALS } from "./data";
import { Reveal } from "./reveal";
import { EYEBROW, HEADING_TRACKING, PROSE_16, ROSE_BRIGHT } from "./tokens";

/** 4th beat — three accounts of standby bids resolving, each naming the tier they landed on. */
export function SocialProof() {
  return (
    <section id="proof" className="border-b border-zinc-900 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={`${EYEBROW} text-zinc-400`}>Notes from the standby line</p>
          <h2 className={`mt-3 max-w-[560px] text-3xl font-extrabold text-white sm:text-4xl ${HEADING_TRACKING}`}>
            Three bids, three different tiers, three calls that landed
          </h2>
          <p className={`mt-4 ${PROSE_16} text-base leading-[1.6] text-zinc-400`}>
            None of these bidders negotiated anything — they picked a number, read the same two
            panels you&apos;re looking at, and waited for the call that matched.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.id} delay={i * 70}>
              <figure className="h-full rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5">
                <Quote aria-hidden className="h-4 w-4" style={{ color: ROSE_BRIGHT }} />
                <blockquote className="mt-3 text-sm leading-[1.6] text-zinc-300">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t border-zinc-800 pt-3">
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-zinc-400">{t.context}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
