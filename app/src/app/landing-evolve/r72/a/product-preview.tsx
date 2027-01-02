"use client";

import { useMemo, useState } from "react";
import { LISTINGS, sortListings, type SortMode } from "./data";
import { ListingCard } from "./listing-card";
import { SectionReveal } from "./section-reveal";
import { BTN_TOGGLE_OFF, BTN_TOGGLE_ON, EYEBROW } from "./ui";

const VISIBLE_COUNT = 6;

export function ProductPreview() {
  const [sortMode, setSortMode] = useState<SortMode>("match");

  const visible = useMemo(() => sortListings(LISTINGS, sortMode).slice(0, VISIBLE_COUNT), [sortMode]);

  return (
    <section id="picks" className="border-t border-zinc-900 px-6 py-24 sm:px-10 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionReveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-[30rem]">
            <p className={EYEBROW}>Graded picks</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-4xl">
              Six listings, ranked two different ways.
            </h2>
            <p className="mt-4 text-base font-normal leading-[1.6] text-zinc-400">
              Each card carries the same inspection record a Repick tech wrote by hand: a grade,
              a seller check, and the reasoning behind the match score.
            </p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Sort graded picks">
            <button
              type="button"
              className={sortMode === "match" ? BTN_TOGGLE_ON : BTN_TOGGLE_OFF}
              aria-pressed={sortMode === "match"}
              onClick={() => setSortMode("match")}
            >
              Best match
            </button>
            <button
              type="button"
              className={sortMode === "discount" ? BTN_TOGGLE_ON : BTN_TOGGLE_OFF}
              aria-pressed={sortMode === "discount"}
              onClick={() => setSortMode("discount")}
            >
              Biggest discount
            </button>
          </div>
        </SectionReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((listing, i) => (
            <SectionReveal key={listing.id} delay={Math.min(i, 3) * 0.04} className="min-w-0">
              <ListingCard listing={listing} variant="rich" />
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
