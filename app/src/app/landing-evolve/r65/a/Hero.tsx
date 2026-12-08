"use client";

import { Check, ArrowRight } from "lucide-react";
import {
  LISTINGS,
  MIN_SELECTED,
  MAX_SELECTED,
  topMatch,
  type Listing,
} from "./data";
import { CompareTable } from "./CompareTable";

interface HeroProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
  hint: string | null;
}

/**
 * Hero renders the headline, subhead, primary CTA, the multi-select chip row AND the live
 * comparison table in one grid — the product + its proof (match %, grade, verified, discount)
 * never leaves the hero's own component, satisfying the "product in the hero" rule by
 * construction rather than by convention.
 */
export function Hero({ selectedIds, onToggle, hint }: HeroProps) {
  const best = topMatch(LISTINGS.filter((l) => selectedIds.includes(l.id)));

  return (
    <section className="relative overflow-hidden bg-white px-4 pt-7 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-10 lg:pt-14">
      {/* Faint grid of accent dots — decorative, static, no contrast-bearing text involved. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #0F766E 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-5 flex items-center justify-between sm:mb-7">
          <span className="text-[15px] font-bold tracking-[-0.02em] text-zinc-900">
            repick
          </span>
          <a
            href="#closing-cta"
            className="hidden rounded-full border border-zinc-300 px-3.5 py-1.5 text-[13px] font-medium text-zinc-700 hover:border-teal-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54] sm:inline-flex"
          >
            Start comparing
          </a>
        </div>

        <div className="grid gap-7 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-teal-700">
              Compare before you commit
            </p>
            <h1
              style={{ fontFamily: "var(--font-display-grotesk)" }}
              className="mt-2.5 text-[clamp(2.1rem,7.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.02em] text-zinc-900"
            >
              Put resale listings side by side, then decide.
            </h1>
            <p className="mt-3.5 max-w-[30rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
              Pick two to four listings from repick&rsquo;s pool below. The table
              recomputes which one actually wins on price, match and condition —
              no scrolling between tabs to find out.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#closing-cta"
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54]"
              >
                Open this comparison
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
              {best && (
                <span className="text-[12px] font-medium text-zinc-500">
                  Right now: <span className="text-zinc-800">{best.name}</span> leads at{" "}
                  <span className="font-mono tabular-nums text-zinc-800">{best.match}%</span> match
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <fieldset className="m-0 border-0 p-0">
              <legend className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                Choose 2–4 listings to compare
              </legend>

              <div
                className="mt-2.5 flex gap-2 overflow-x-auto overscroll-x-contain pb-1"
                role="group"
                aria-label="Listing selection"
              >
                {LISTINGS.map((l) => (
                  <ListingChip
                    key={l.id}
                    listing={l}
                    checked={selectedIds.includes(l.id)}
                    onToggle={() => onToggle(l.id)}
                  />
                ))}
              </div>

              <p
                id="compare-selection-hint"
                aria-live="polite"
                className="mt-1.5 min-h-[1.1rem] text-[11px] font-normal text-teal-700"
              >
                {hint ?? ""}
              </p>
            </fieldset>

            <div className="mt-2">
              <CompareTable selectedIds={selectedIds} />
            </div>
            <p className="mt-2 text-[11px] font-normal text-zinc-500">
              {selectedIds.length} of {MAX_SELECTED} max selected · at least {MIN_SELECTED} required
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ListingChip({
  listing,
  checked,
  onToggle,
}: {
  listing: Listing;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={
        "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0B5B54] " +
        (checked
          ? "border-teal-700 bg-teal-700 text-white"
          : "border-zinc-200 bg-zinc-100 text-zinc-700 hover:border-zinc-300")
      }
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={onToggle}
        aria-describedby="compare-selection-hint"
      />
      {checked ? <Check aria-hidden="true" className="size-3.5" /> : null}
      <span className="whitespace-nowrap">
        {listing.name} · <span className="font-mono tabular-nums">${listing.price.toLocaleString("en-US")}</span>
      </span>
    </label>
  );
}
