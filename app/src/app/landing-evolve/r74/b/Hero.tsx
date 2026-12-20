"use client";

import { ArrowUpRight, Users } from "lucide-react";
import { Knob } from "./Knob";
import { Leaderboard } from "./Leaderboard";
import type { Seller } from "./data";

export function Hero({
  sellers,
  threshold,
  onThresholdChange,
  qualifying,
  total,
}: {
  sellers: Seller[];
  threshold: number;
  onThresholdChange: (value: number) => void;
  qualifying: number;
  total: number;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pt-8 pb-10 sm:pt-10 lg:pt-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Left: headline, asymmetric, left-aligned */}
        <div className="lg:col-span-5">
          <p
            className="text-[11px] font-semibold text-amber-400"
            style={{ letterSpacing: "0.28em" }}
          >
            TRUST THRESHOLD
          </p>
          <h1
            className="mt-4 font-extrabold text-white"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              fontSize: "clamp(2.5rem, 1.85rem + 3.2vw, 4.1rem)",
              lineHeight: 1.04,
              letterSpacing: "-0.01em",
            }}
          >
            Set the floor.
            <br />
            See who still clears it.
          </h1>
          <p className="mt-5 max-w-[30rem] text-base font-normal leading-[1.6] text-zinc-400">
            Floorline turns seller trust into one number you control. Drag the dial, and the
            roster in front of you answers instantly — no refresh, no recalculated page.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#closing-cta"
              className="group inline-flex items-center gap-2 rounded-full bg-amber-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBBF24]"
            >
              Start setting your floor
              <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
            <span className="text-xs font-normal text-zinc-400">No card. No commitment.</span>
          </div>
        </div>

        {/* Right: the proof — knob + live leaderboard, inside the hero itself */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-zinc-800 bg-[#121218] p-5 sm:p-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-7">
              <Knob value={threshold} onChange={onThresholdChange} label="Minimum trust threshold" size={176} />
              <div className="w-full">
                <div
                  className="inline-flex items-center gap-2 rounded-full border border-amber-700/70 bg-amber-900/10 px-3 py-1.5 text-sm font-semibold text-amber-400"
                  aria-live="polite"
                >
                  <Users size={15} aria-hidden="true" />
                  {qualifying} of {total} sellers clear a {threshold} floor
                </div>
                <p className="mt-3 text-sm font-normal leading-[1.6] text-zinc-400">
                  Drag the dial or use the arrow keys. Every seller below your line drops out of
                  the qualifying set in place — same row, same rank, new status.
                </p>
              </div>
            </div>
            <div className="mt-6">
              <Leaderboard sellers={sellers} threshold={threshold} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
