"use client";

import { Clock, DollarSign, ShieldCheck } from "lucide-react";
import type { TimelineResult } from "./lib/timeline";
import { Reveal } from "./reveal";

interface ValueSectionProps {
  urgency: number;
  insured: boolean;
  timeline: TimelineResult;
}

export function ValueSection({ urgency, insured, timeline }: ValueSectionProps) {
  const longest = timeline.stages.reduce((a, b) => (b.hours > a.hours ? b : a));

  const tiles = [
    {
      n: "01",
      icon: Clock,
      title: "Routing speed",
      body: (
        <>
          At <span className="font-semibold tabular-nums text-zinc-100">{timeline.tierLabel}</span>{" "}
          urgency, the plan totals{" "}
          <span className="font-semibold tabular-nums text-zinc-100">{timeline.totalHours}h</span>{" "}
          — arriving {timeline.arrivalRelative} ({timeline.arrivalDate}). Right now,{" "}
          <span className="font-semibold text-zinc-100">{longest.label}</span> takes the longest
          slice, at{" "}
          <span className="font-semibold tabular-nums text-zinc-100">{longest.hours}h</span>.
        </>
      ),
    },
    {
      n: "02",
      icon: DollarSign,
      title: "Dispatch fee",
      body: (
        <>
          Rush compression currently costs{" "}
          <span className="font-semibold tabular-nums text-zinc-100">+${timeline.rushFee}</span>,
          on top of the settled item price. Nothing here is a flat surcharge — it scales with
          exactly how much time the dial is cutting from Inspect, Pack, Ship, and Deliver.
        </>
      ),
    },
    {
      n: "03",
      icon: ShieldCheck,
      title: "Protection",
      body: insured ? (
        <>
          Insured shipping is <span className="font-semibold text-zinc-100">on</span>: a Protect
          stage now sits in the plan, adding reinforced packaging and a signed condition
          affidavit for{" "}
          <span className="font-semibold tabular-nums text-zinc-100">+${timeline.insuranceFee}</span>.
        </>
      ) : (
        <>
          Insured shipping is <span className="font-semibold text-zinc-100">off</span>. Switch it
          on above and a Protect stage is inserted into the plan — the timeline, ETA, and fee all
          recalculate immediately.
        </>
      ),
    },
  ];

  return (
    <section className="bg-[#0b0b0f] px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="max-w-xl">
            <p className="text-[10px] font-semibold text-[#6690ff]" style={{ letterSpacing: "0.28em" }}>
              VALUE, RECOMPUTED LIVE
            </p>
            <h2
              className="mt-2 text-zinc-50"
              style={{ letterSpacing: "-0.02em", fontWeight: 800, fontSize: "clamp(1.5rem, 1rem + 2.2vw, 2.25rem)" }}
            >
              The dial you moved above is still running.
            </h2>
            <p className="mt-2.5 font-normal leading-[1.6] text-zinc-400" style={{ maxWidth: "30rem", fontSize: "15px" }}>
              These three readings are driven by the same urgency and insurance state as
              the hero plan — nothing below is a separate, hardcoded example.
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {tiles.map((tile, i) => {
            const Icon = tile.icon;
            return (
              <Reveal key={tile.n} delay={i * 0.06}>
                <div className="relative h-full rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                  <span
                    className="absolute right-4 top-4 text-[11px] font-normal tabular-nums text-zinc-400"
                    aria-hidden="true"
                  >
                    {tile.n}
                  </span>
                  <Icon className="h-5 w-5 text-[#6690ff]" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold text-zinc-100">{tile.title}</h3>
                  <p className="mt-2 font-normal leading-[1.6] text-zinc-400" style={{ fontSize: "14px" }}>
                    {tile.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <p className="sr-only font-normal" aria-live="polite">
          Urgency set to {urgency} of 100, tier {timeline.tierLabel}, insured{" "}
          {insured ? "on" : "off"}.
        </p>
      </div>
    </section>
  );
}
