"use client";

import { ArrowRight } from "lucide-react";
import type { ConditionBlend } from "./conditionBlend";
import { DEVICE_LABEL, formatUsd } from "./conditionBlend";
import { Reveal } from "./Reveal";

/**
 * Manipulation-persists-to-CTA rule: this recap sentence reads `blend` —
 * the exact object the Hero's slider produced via `getConditionBlend` —
 * never a second hardcoded price/label that merely looks plausible. Move
 * the slider, scroll down, and this sentence changes with it.
 *
 * Contrast: white text on violet-600 fill = 5.70:1, which clears AA at
 * both large (≥3:1) and normal/small (≥4.5:1) text sizes, so unlike a
 * lighter accent the whole closing block can stay white-on-fill without a
 * separate dark-ink exception for the body copy.
 */
export function ClosingCta({ blend }: { blend: ConditionBlend }) {
  return (
    <section id="closing-cta" className="bg-violet-600 px-4 py-20 sm:px-6 sm:py-28 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
            Pick your wear. We&apos;ll find the price.
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.6] text-white sm:text-base">
            Right now that&apos;s a {DEVICE_LABEL} at{" "}
            <span className="tabular-nums font-semibold">{formatUsd(blend.price)}</span> —{" "}
            <span className="font-semibold">{blend.label}</span> condition,{" "}
            <span className="tabular-nums font-semibold">{blend.discountPercent}%</span> below
            retail. Move the slider above and this line moves with it.
          </p>
          <a
            href="#"
            className="mt-8 inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            See today&apos;s matches
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
          <p className="mt-6 text-xs tracking-[0.16em] text-white">
            REPICK · AI-MATCHED RESALE FOR USED ELECTRONICS
          </p>
        </Reveal>
      </div>
    </section>
  );
}
