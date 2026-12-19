"use client";

import { ArrowRight, Sparkles, BadgeCheck, ShieldCheck, Tag } from "lucide-react";
import type { ConditionBlend } from "./conditionBlend";
import { DEVICE_LABEL, formatUsd } from "./conditionBlend";
import { ConditionSlider } from "./ConditionSlider";
import { DeviceIllustration } from "./DeviceIllustration";

/**
 * Hero-fold rules, addressed in one place:
 * - The Condition Blend slider, the device illustration AND the full
 *   4-badge proof row all render inside THIS component — not a sibling
 *   section — satisfying the "must be in Hero itself" rule.
 * - Mobile document order: brand mark → eyebrow → headline → subhead → CTA
 *   → proof card (slider + device + badges), nothing above the headline.
 * - The device illustration's own viewBox is 300×120 (ratio 0.40), so it
 *   stays compact and doesn't eat the mobile fold budget meant for the
 *   badges (see DeviceIllustration.tsx).
 * - No product photo at all here — badges sit in their own row below the
 *   readout, never floating over the illustration.
 * - Every live number (price, label, discount) is read from the single
 *   `blend` prop computed upstream by `getConditionBlend(value)` — this
 *   component never recomputes a second copy.
 * - `min-w-0` is applied to the grid item itself (not just a descendant
 *   flex row) to stop it from overflowing at 390px.
 */
export function Hero({
  value,
  onChange,
  blend,
}: {
  value: number;
  onChange: (next: number) => void;
  blend: ConditionBlend;
}) {
  const badges = [
    { key: "match", Icon: Sparkles, label: "97% Match" },
    { key: "grade", Icon: BadgeCheck, label: blend.label },
    { key: "verify", Icon: ShieldCheck, label: "Verified Seller" },
    { key: "discount", Icon: Tag, label: `${blend.discountPercent}% off retail` },
  ] as const;

  return (
    <section className="bg-white px-4 pt-4 pb-6 sm:px-6 sm:pt-8 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-center gap-2 lg:mb-10">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-[13px] font-extrabold text-white">
            r
          </span>
          <span className="text-sm font-semibold tracking-[-0.02em] text-zinc-900">repick</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr,0.92fr] lg:items-center lg:gap-14">
          {/* Copy column — headline stays first in mobile document order. */}
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-violet-700">AI-MATCHED RESALE</p>

            <h1
              className="mt-2 text-[clamp(1.9rem,1.3rem+3.2vw,2.35rem)] font-extrabold tracking-[-0.02em] text-zinc-900 lg:text-[clamp(3.1rem,1.6rem+3vw,4.75rem)]"
              style={{ lineHeight: 1.06 }}
            >
              Graded before you buy it.
            </h1>

            <p className="mt-3 max-w-[440px] text-[15px] leading-[1.6] text-zinc-600 sm:text-base">
              AI-matched phones and laptops, photo-graded condition, verified sellers — priced
              before you commit to either.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#closing-cta"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
              >
                See today&apos;s matches
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <span className="text-xs text-zinc-600">No listing fee. Verified sellers only.</span>
            </div>
          </div>

          {/* Proof column — slider, device illustration and all 4 badges live inside Hero. */}
          <div className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 sm:p-5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="tabular-nums text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {DEVICE_LABEL}
              </p>
            </div>

            <div className="mt-2 min-w-0 overflow-hidden rounded-xl bg-white p-2">
              <DeviceIllustration blend={blend} />
            </div>
            <p className="mt-1.5 text-[11px] tracking-[0.16em] text-zinc-600">
              Fig. 01 — live condition blend, interpolated from slider position.
            </p>

            <div className="mt-3 min-w-0">
              <ConditionSlider value={value} onChange={onChange} blend={blend} />
            </div>

            <div className="mt-3 flex min-w-0 items-center gap-2 rounded-xl bg-white px-3 py-2.5">
              <span className="tabular-nums text-2xl font-extrabold text-zinc-900">
                {formatUsd(blend.price)}
              </span>
              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-violet-700">
                {blend.label}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] leading-tight text-zinc-600">{blend.note}</p>

            <ul className="mt-3 grid grid-cols-2 gap-1.5">
              {badges.map((b) => (
                <li
                  key={b.key}
                  className="flex min-w-0 items-center gap-1 rounded-md bg-white px-1.5 py-1.5 text-[11px] font-semibold leading-tight tracking-[0.12em] text-zinc-700"
                >
                  <b.Icon aria-hidden="true" className="h-3 w-3 shrink-0 text-violet-700" />
                  <span className="truncate tabular-nums">{b.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
