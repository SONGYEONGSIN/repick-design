"use client";

import { ArrowRight } from "lucide-react";
import type { Persona } from "../copy";
import { HERO_COPY, HEADLINE_METRIC, PRODUCTS } from "../copy";
import { PersonaToggle } from "./PersonaToggle";
import { ProductCard } from "./ProductCard";

/**
 * Hero fold rules, addressed in one place:
 * - Device (PersonaToggle) and the full 4-badge product-proof cards render
 *   inside THIS component, not a sibling section (rule 1).
 * - Desktop: a 2-column grid keeps the stacked height modest so cards clear
 *   1280/1440/1920px without scrolling (rule 2).
 * - Mobile: plain DOM order (no column reorder trick) puts the headline
 *   first and the toggle + cards immediately after the CTA — near the top,
 *   but not shoved above the headline (rules 3 & 4).
 * - Default persona is "buying", and HERO_COPY.buying + the two compact
 *   cards below are real, complete content at first paint (rule 5).
 * - Both compact cards render getBadges()'s full 4 badges, on both widths,
 *   in both persona states (rule 6).
 * - Cards use a fixed 80px thumbnail laid out horizontally, not a full-width
 *   stacked photo, so they stay budget-light on 390px (rule 7).
 * - The only decorative element here is the sliding toggle thumb — no
 *   persona illustration competing for mobile height (rule 8).
 */
export function Hero({
  persona,
  onChange,
}: {
  persona: Persona;
  onChange: (next: Persona) => void;
}) {
  const copy = HERO_COPY[persona];
  const metric = HEADLINE_METRIC[persona];
  const cardProducts = PRODUCTS.slice(0, 2);

  return (
    <section className="bg-white px-4 pb-14 pt-5 sm:px-6 sm:pb-20 sm:pt-8 lg:px-10 lg:pb-28 lg:pt-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center gap-2 lg:mb-10">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-[13px] font-extrabold text-white">
            r
          </span>
          <span className="text-sm font-semibold tracking-[-0.01em] text-zinc-900">repick</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.05fr,0.95fr] lg:items-center lg:gap-14">
          {/* Copy column — headline stays first in document order on mobile. */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] text-amber-700">{copy.eyebrow}</p>

            <h1
              className="mt-2 font-extrabold tracking-[-0.02em] text-zinc-900"
              style={{ fontSize: "clamp(1.75rem, 1.1rem + 4.2vw, 4rem)", lineHeight: 1.08 }}
            >
              {copy.headline}
            </h1>

            <p className="mt-3 max-w-[500px] text-[15px] leading-[1.6] text-zinc-600 sm:text-base">
              {copy.subhead}
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PersonaToggle persona={persona} onChange={onChange} />
              <a
                href="#closing-cta"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
              >
                {copy.ctaLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-2 text-xs text-zinc-500">{copy.ctaSublabel}</p>
          </div>

          {/* Proof column — cards + stat live inside Hero itself. */}
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 sm:p-5">
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                {copy.proofLabel}
              </p>
            </div>

            <div className="space-y-2">
              {cardProducts.map((product) => (
                <ProductCard key={product.id} product={product} persona={persona} variant="compact" />
              ))}
            </div>

            <div className="mt-2.5 flex items-baseline gap-2 rounded-xl bg-white px-3 py-2">
              <span className="text-2xl font-extrabold text-amber-600">{metric.value}</span>
              <span className="text-[12px] leading-tight text-zinc-600">{metric.label}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
