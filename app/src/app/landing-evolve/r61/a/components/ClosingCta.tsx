"use client";

import { ArrowRight } from "lucide-react";
import { formatUsd, PAIR_DISCOUNT_LABEL } from "../lib/bundle";
import { useBundle } from "./BundleContext";

/**
 * The closing CTA. `recap` below is built entirely from `useBundle().breakdown` — the same
 * computation the device itself renders — so a different toggle combination higher up the page
 * changes this sentence too, not just the device.
 */
export default function ClosingCta() {
  const { breakdown } = useBundle();
  const { count, total, pairActive, discount } = breakdown;

  const recap =
    count === 0
      ? "Your current plan: no add-ons, $0/mo."
      : pairActive
        ? `Your current plan: ${count} add-on${count === 1 ? "" : "s"}, ${formatUsd(total)}/mo — ${formatUsd(discount)} saved by the ${PAIR_DISCOUNT_LABEL}.`
        : `Your current plan: ${count} add-on${count === 1 ? "" : "s"}, ${formatUsd(total)}/mo.`;

  return (
    <section
      id="closing-cta"
      aria-labelledby="closing-heading"
      className="bg-zinc-900 py-24 text-white"
    >
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
        <h2
          id="closing-heading"
          className="text-[clamp(1.75rem,4vw,2.5rem)] font-extrabold tracking-[-0.02em]"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Build your bundle, then check out.
        </h2>
        <p className="mt-4 text-base leading-[1.6] text-zinc-300" aria-live="polite">
          {recap}
        </p>
        <a
          href="#product-preview"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-emerald-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Start matching devices
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
