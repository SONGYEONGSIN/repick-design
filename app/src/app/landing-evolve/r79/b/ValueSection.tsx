"use client";

import { BadgeCheck, Search, ShieldCheck } from "lucide-react";
import type { RankedListing } from "./data";
import { Reveal } from "./Reveal";

const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" } as const;

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    body: "Every seller badge on this page reflects a real identity and return-policy check completed before a listing goes live.",
  },
  {
    icon: BadgeCheck,
    title: "Condition, graded",
    body: "Each item carries a letter grade — A for like-new, B for light signs of wear — plus a plain-English note on anything we noticed.",
  },
  {
    icon: Search,
    title: "Search does the filtering",
    body: "No dropdowns to configure. Type the word that matters to you and the whole ranking above updates instantly.",
  },
];

export function ValueSection({
  query,
  isSearching,
  isFallback,
  matchCount,
  total,
  top,
}: {
  query: string;
  isSearching: boolean;
  isFallback: boolean;
  matchCount: number;
  total: number;
  top: RankedListing;
}) {
  return (
    <section id="value" className="border-t border-zinc-200 bg-zinc-50/60">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
        <Reveal>
          <div className="rounded-2xl border border-zinc-200 bg-white p-7 sm:p-8">
            <p className="text-[13px] font-semibold uppercase tracking-[0.28em] text-[#BE123C]">
              Driven by your search
            </p>
            <p className="mt-4 max-w-[560px] text-lg font-normal leading-[1.6] text-zinc-800">
              {isSearching && isFallback ? (
                <>
                  No listings match{" "}
                  <span className="font-extrabold text-zinc-900">&ldquo;{query.trim()}&rdquo;</span> — showing the
                  catalog&apos;s overall top pick instead:{" "}
                </>
              ) : isSearching ? (
                <>
                  Searching{" "}
                  <span className="font-extrabold text-zinc-900">&ldquo;{query.trim()}&rdquo;</span> —{" "}
                  <span className="tabular-nums font-extrabold text-zinc-900">{matchCount}</span> of{" "}
                  <span className="tabular-nums font-extrabold text-zinc-900">{total}</span> listings
                  qualify. Top match:{" "}
                </>
              ) : (
                <>
                  Showing the full catalog —{" "}
                  <span className="tabular-nums font-extrabold text-zinc-900">{total}</span> of{" "}
                  <span className="tabular-nums font-extrabold text-zinc-900">{total}</span> listings.
                  Top pick overall:{" "}
                </>
              )}
              <span className="font-extrabold text-zinc-900">{top.listing.name}</span> at{" "}
              <span className="tabular-nums font-extrabold text-zinc-900">${top.listing.price}</span>,
              saving{" "}
              <span className="tabular-nums font-extrabold text-[#BE123C]">
                ${top.listing.originalPrice - top.listing.price}
              </span>{" "}
              (<span className="tabular-nums font-extrabold text-[#BE123C]">{top.discountPercent}%</span>{" "}
              off).
            </p>
          </div>
        </Reveal>

        <h2
          className="mt-16 text-3xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-4xl"
          style={DISPLAY_FONT}
        >
          Why trust the ranking
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.08}>
              <div>
                <pillar.icon aria-hidden="true" className="h-6 w-6 text-[#BE123C]" />
                <h3 className="mt-4 text-base font-extrabold tracking-[-0.02em] text-zinc-900">
                  {pillar.title}
                </h3>
                <p className="mt-2 max-w-[320px] text-[15px] font-normal leading-[1.6] text-zinc-600">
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
