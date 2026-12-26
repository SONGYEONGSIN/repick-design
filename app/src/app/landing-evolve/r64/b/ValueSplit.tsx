"use client";

import { SquareSplitHorizontal, ScanLine, CircleDollarSign } from "lucide-react";
import { Reveal } from "./Reveal";

const PILLARS = [
  {
    key: "claim",
    Icon: SquareSplitHorizontal,
    title: "Claimed vs. verified",
    body: "The seller writes the listing. repick's inspection team re-photographs the item under the same light every time, so what you dragged through above is the actual gap — not a guess.",
  },
  {
    key: "grade",
    Icon: ScanLine,
    title: "Graded, not guessed",
    body: "Every photo pair is read into one of four condition grades, the same ones behind the badge on the jacket above — consistent whether the item is a jacket, a bag or a pair of boots.",
  },
  {
    key: "price",
    Icon: CircleDollarSign,
    title: "Price adjusts automatically",
    body: "When the inspection finds more wear than claimed, the price moves down before the listing goes live — never after you've already paid the asking price.",
  },
] as const;

/**
 * Textual 3-split. The interactive manipulation itself lives in the Hero
 * (same mechanism, same `t` value) — this section explains the three
 * systems behind it without introducing a second, disconnected control.
 */
export function ValueSplit() {
  return (
    <section className="bg-[#0e0e13] px-4 py-24 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#B6A6F0]">HOW REPICK WORKS</p>
          <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl lg:text-4xl">
            Three systems, one divider.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.key} delay={i * 0.08} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#13121a] p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#6E56CF]/15">
                  <pillar.Icon aria-hidden="true" className="h-5 w-5 text-[#B6A6F0]" />
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 max-w-[430px] text-[14px] leading-[1.6] text-[#C7C6D1]">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
