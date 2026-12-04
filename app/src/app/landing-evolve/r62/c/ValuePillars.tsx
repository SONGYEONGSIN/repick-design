"use client";

import { Search, ScanLine, ShieldCheck } from "lucide-react";
import { Reveal } from "./Reveal";

const PILLARS = [
  {
    key: "match",
    Icon: Search,
    title: "AI match, not a keyword search",
    body: "repick ranks every listing against your exact model, storage and budget, then shows the reasoning behind each match — not just a feed sorted by price.",
  },
  {
    key: "grade",
    Icon: ScanLine,
    title: "Condition graded, not self-reported",
    body: "Sellers upload structured photos; repick's grading model reads wear across screen, body and ports into one consistent label, the same one you just moved on the slider above.",
  },
  {
    key: "verify",
    Icon: ShieldCheck,
    title: "Sellers verified before listing",
    body: "ID, device IMEI and prior sale history are checked before a listing goes live, so the badge on a card means the same thing on every listing.",
  },
] as const;

export function ValuePillars() {
  return (
    <section className="bg-zinc-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-violet-700">HOW REPICK WORKS</p>
          <h2 className="mt-3 max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl lg:text-4xl">
            Three systems, one listing.
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.key} delay={i * 0.08} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50">
                  <pillar.Icon aria-hidden="true" className="h-5 w-5 text-violet-700" />
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-zinc-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 max-w-[280px] text-[14px] leading-[1.6] text-zinc-600">{pillar.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
