"use client";

import { ArrowRight } from "lucide-react";
import { demandLabel, getRegion } from "./data";

type ClosingCTAProps = {
  selectedId: string;
};

/**
 * Closes on the exact region a visitor landed on, wherever they last changed it — the map, the
 * table, or neither (the default region still has real numbers, never a placeholder).
 */
export default function ClosingCTA({ selectedId }: ClosingCTAProps) {
  const region = getRegion(selectedId);
  const label = demandLabel(region.demandScore);

  return (
    <section id="estimate" className="border-t border-zinc-200 bg-white py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="min-w-0 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-rose-700">
              {region.name}, your selection
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-wide)" }}
              className="mt-4 text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-zinc-900"
            >
              See what sold in {region.name} last month.
            </h2>
            <p className="mt-5 max-w-[32rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
              That&rsquo;s the exact region you picked above — not a rounded headline number.
              Change it anytime and this whole section follows.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#region-table"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-rose-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
              >
                Start my {region.name} listing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#region-table"
                className="text-sm font-semibold text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
              >
                Pick a different region
              </a>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
              {region.name} · last 30 days
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-5">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
                  Items sold
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {region.itemsSold30d}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
                  Avg price
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  ${region.avgPriceUsd}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
                  Days to sell
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {region.daysToSell}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
                  Demand
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {label}
                  <span className="ml-1.5 text-xs font-semibold text-zinc-600">
                    {region.demandScore}/100
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
