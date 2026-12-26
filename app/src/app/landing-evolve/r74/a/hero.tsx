"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import {
  BASE_PRICE_USD,
  DEFECTS,
  PRODUCT_BRAND,
  PRODUCT_IMAGE_ALT,
  PRODUCT_IMAGE_SRC,
  PRODUCT_NAME,
  PRODUCT_SIZE,
} from "./data";

type HeroProps = {
  taggedIds: string[];
  onToggle: (id: string) => void;
  totalDeduction: number;
  finalPrice: number;
  grade: string;
};

/**
 * The single h1 on this route lives here, alongside the tagger itself — the brief requires the
 * proof surface to clear the fold with the headline rather than living in a section below it.
 */
export default function Hero({ taggedIds, onToggle, totalDeduction, finalPrice, grade }: HeroProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const taggedSet = new Set(taggedIds);
  const flaggedDefects = DEFECTS.filter((d) => taggedSet.has(d.id));

  return (
    <section className="border-b border-zinc-200 bg-white pt-10 pb-12 sm:pt-14 sm:pb-14 lg:pt-12 lg:pb-14">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 gap-10 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12 lg:px-10">
        {/* Left: headline */}
        <div className="min-w-0 lg:pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-700">
            Condition grading, done in the open
          </p>

          <h1
            style={{ fontFamily: "var(--font-display-mono)" }}
            className="mt-4 max-w-xl text-[clamp(2.1rem,5.4vw,3.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-zinc-900"
          >
            Tag what you see.
            <br />
            Watch the price answer back.
          </h1>

          <p className="mt-5 max-w-[33rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
            This {PRODUCT_NAME}, built by {PRODUCT_BRAND}, is shot with the exact rubric our
            inspectors use. Tap a zone on the shoe to flag a defect, and the grade and price
            adjust from your tags, live — the same arithmetic a listing runs before it ever
            reaches a buyer.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#get-started"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-teal-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              List your first pair
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal text-zinc-500">
              No account needed to try the tagger below.
            </span>
          </div>
        </div>

        {/* Right: the tagger, inside the hero, visible without scrolling */}
        <figure id="tagger" className="min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <p aria-live="polite" className="sr-only">
            Grade {grade}, adjusted price ${finalPrice}, total deduction ${totalDeduction}.
          </p>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-100">
            <Image
              src={PRODUCT_IMAGE_SRC}
              alt={PRODUCT_IMAGE_ALT}
              fill
              preload
              sizes="(min-width: 1024px) 520px, 100vw"
              style={{ objectFit: "cover" }}
            />

            {DEFECTS.map((defect) => {
              const tagged = taggedSet.has(defect.id);
              const hovered = hoveredId === defect.id;
              return (
                <button
                  key={defect.id}
                  type="button"
                  aria-pressed={tagged}
                  aria-label={`${defect.name}, minus $${defect.deductionUsd}. ${
                    tagged ? "Flagged — select to remove." : "Not flagged — select to add."
                  }`}
                  onClick={() => onToggle(defect.id)}
                  onMouseEnter={() => setHoveredId(defect.id)}
                  onMouseLeave={() => setHoveredId((id) => (id === defect.id ? null : id))}
                  onFocus={() => setHoveredId(defect.id)}
                  onBlur={() => setHoveredId((id) => (id === defect.id ? null : id))}
                  style={{ left: `${defect.x}%`, top: `${defect.y}%` }}
                  className={[
                    "absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 transition-transform motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600",
                    tagged
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-teal-600 bg-white/95 text-teal-700",
                    hovered ? "scale-125" : "scale-100",
                  ].join(" ")}
                >
                  {tagged ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom scrim band: grade + price, kept off the photo itself */}
          <div className="flex items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-5 py-4">
            <div className="flex items-center gap-3">
              <span
                style={{ fontFamily: "var(--font-display-mono)" }}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-xl font-extrabold text-white"
                aria-hidden="true"
              >
                {grade}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Current grade
                </p>
                <p className="text-sm font-semibold text-zinc-900">
                  Grade {grade}
                  <span className="sr-only"> — live, based on {flaggedDefects.length} flagged zone{flaggedDefects.length === 1 ? "" : "s"}</span>
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Adjusted price
              </p>
              <p
                style={{ fontFamily: "var(--font-display-mono)" }}
                className="text-xl font-extrabold text-zinc-900"
              >
                ${finalPrice}
                {totalDeduction > 0 && (
                  <span className="ml-2 text-sm font-normal text-zinc-500 line-through">
                    ${BASE_PRICE_USD}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Running price-adjustment breakdown, always visible, never hidden behind hover */}
          <div className="border-t border-zinc-200 px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Price adjustment
            </p>

            {flaggedDefects.length === 0 ? (
              <p className="mt-2 text-sm font-normal text-zinc-500">
                No condition flags yet — tap a hotspot on the photo to start grading.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {flaggedDefects.map((defect) => (
                  <li
                    key={defect.id}
                    onMouseEnter={() => setHoveredId(defect.id)}
                    onMouseLeave={() => setHoveredId((id) => (id === defect.id ? null : id))}
                    className={[
                      "flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors motion-reduce:transition-none",
                      hoveredId === defect.id ? "bg-teal-50" : "bg-transparent",
                    ].join(" ")}
                  >
                    <span className="text-sm font-normal text-zinc-700">{defect.name}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-900">
                        -${defect.deductionUsd}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggle(defect.id)}
                        aria-label={`Remove ${defect.name} flag`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-200 pt-3">
              <span className="text-sm font-semibold text-zinc-900">Total deduction</span>
              <span className="text-sm font-semibold text-zinc-900">-${totalDeduction}</span>
            </div>
          </div>

          <figcaption className="max-w-[23rem] border-t border-zinc-200 px-5 py-3 text-xs font-normal leading-[1.5] text-zinc-500">
            {PRODUCT_NAME} · {PRODUCT_SIZE} · this is the live rubric, not a mockup — your tags
            drive the grade above and the closing total at the bottom of the page.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
