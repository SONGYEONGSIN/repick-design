"use client";

import { ArrowRight, Sparkles, BadgeCheck, ShieldCheck, Tag } from "lucide-react";
import type { ConditionMatch } from "./conditionMatch";
import { ITEM_NAME, SELLER_ASKING_PRICE, formatUsd } from "./conditionMatch";
import { CompareSlider } from "./CompareSlider";

const SELLER_IMAGE = {
  src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80",
  alt: "Seller's listing photo: a person wearing a beige oversized field jacket outdoors in flattering light",
};
const INSPECTION_IMAGE = {
  src: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80",
  alt: "repick's inspection photo: the same style of jacket laid flat under even studio light, showing its true wear",
};

/**
 * Hero-fold rules, addressed in one place (same component, not a sibling
 * section):
 * - Headline, subhead and the single CTA render first in document order.
 * - The Condition Compare drag divider AND the full 4-badge proof row
 *   render inside THIS component, in the same grid — not pushed to a
 *   section below it.
 * - Every live number in the proof row (match %, grade, price) is read
 *   from the single `match` prop the parent computed from
 *   `getConditionMatch(t)` — this component never recomputes a second copy.
 * - `min-w-0` guards the grid item so nothing overflows at 390px, and the
 *   proof card's own padding/type scale is tuned down below `lg` to keep
 *   the whole card inside the mobile fold alongside the headline.
 */
export function Hero({
  t,
  onChange,
  match,
}: {
  t: number;
  onChange: (next: number) => void;
  match: ConditionMatch;
}) {
  const badges = [
    { key: "match", Icon: Sparkles, label: `${match.score}% Match` },
    { key: "grade", Icon: BadgeCheck, label: match.grade },
    { key: "verify", Icon: ShieldCheck, label: "Inspected by repick" },
    { key: "price", Icon: Tag, label: `${match.discountPercent}% adjusted` },
  ] as const;

  return (
    <section className="bg-[#0B0B0F] px-4 pt-4 pb-6 sm:px-6 sm:pt-9 sm:pb-16 lg:px-10 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-2 flex items-center gap-2 lg:mb-10">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-[12px] font-extrabold text-[#0B0B0F]">
            r
          </span>
          <span className="text-[13px] font-semibold tracking-[-0.02em] text-white">repick</span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr,1fr] lg:items-center lg:gap-14">
          {/* Copy column — headline stays first in mobile document order. */}
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.28em] text-[#B6A6F0]">
              VERIFIED CONDITION, NOT SELF-REPORTED
            </p>

            <h1
              className="mt-2 text-[clamp(1.75rem,1.3rem+2.6vw,2.1rem)] font-extrabold tracking-[-0.02em] text-white lg:text-[clamp(2.75rem,1.5rem+2.8vw,4.25rem)]"
              style={{ lineHeight: 1.08, fontFamily: "var(--font-display-grotesk)" }}
            >
              Drag past the listing photo.
            </h1>

            <p className="mt-2.5 max-w-[460px] text-[15px] leading-[1.6] text-[#C7C6D1] lg:mt-3">
              repick re-photographs and grades every item before it ships. Drag the
              divider to see where this jacket&apos;s claim and its verified condition diverge.
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center lg:mt-5 lg:gap-3">
              <a
                href="#listings"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6E56CF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7c63e3] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#B6A6F0]"
              >
                See today&apos;s verified matches
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <span className="text-[13px] text-[#A1A1AA]">No listing fee. Every item inspected.</span>
            </div>
          </div>

          {/* Proof column — compare slider + all 4 badges live inside Hero. */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-[#13121a] p-2.5 sm:p-4 lg:p-5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                {ITEM_NAME}
              </p>
              <span className="shrink-0 text-[10px] font-semibold tabular-nums tracking-[0.12em] text-[#A1A1AA]">
                asking {formatUsd(SELLER_ASKING_PRICE)}
              </span>
            </div>

            <div id="condition-compare" className="mt-2 min-w-0">
              <CompareSlider
                value={t}
                onChange={onChange}
                match={match}
                sellerImage={SELLER_IMAGE}
                inspectionImage={INSPECTION_IMAGE}
              />
            </div>

            <div className="mt-2.5 flex min-w-0 items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
              <span className="tabular-nums text-xl font-extrabold text-white sm:text-2xl">
                {formatUsd(match.price)}
              </span>
              {match.price < SELLER_ASKING_PRICE && (
                <span className="tabular-nums text-[13px] text-[#A1A1AA] line-through">
                  {formatUsd(SELLER_ASKING_PRICE)}
                </span>
              )}
              <span className="ml-auto shrink-0 rounded-full bg-[#6E56CF] px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-white">
                {match.grade}
              </span>
            </div>
            {/* Hidden visually below `lg` to keep the mobile fold compact — still present
                for assistive tech, and the slider's own aria-live region already announces
                this same text on every drag, so no information is lost either way. */}
            <p className="sr-only lg:not-sr-only lg:mt-1.5 lg:text-[12px] lg:leading-tight lg:text-[#C7C6D1]">
              {match.label}
            </p>

            <ul className="mt-2 grid grid-cols-2 gap-1">
              {badges.map((b) => (
                <li
                  key={b.key}
                  className="flex min-w-0 items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 text-[11px] font-semibold leading-tight tracking-[0.04em] text-[#E7E6EC]"
                >
                  <b.Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#B6A6F0]" />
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
