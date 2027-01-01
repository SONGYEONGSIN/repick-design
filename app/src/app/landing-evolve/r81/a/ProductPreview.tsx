"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { BadgeCheck, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import {
  PREVIEW_CARDS,
  PREVIEW_FILTERS,
  formatUsd,
  previewDiscountPercent,
  type PreviewCard,
} from "./data";
import {
  ACCENT_FILL,
  ACCENT_TEXT,
  EYEBROW,
  FOCUS_RING,
  FOCUS_RING_ON_ACCENT,
  MUTED_TEXT,
  ON_ACCENT_TEXT,
  PROSE_460,
} from "./tokens";
import { Reveal } from "./Reveal";

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

function Card({ card }: { card: PreviewCard }) {
  const discount = previewDiscountPercent(card);
  return (
    <article
      className="flex h-full min-w-0 flex-col gap-3 rounded-[24px] border bg-white p-4"
      style={{ borderColor: "#E4DFD4" }}
    >
      {/* Fixed aspect-ratio + reserved bg color; badges sit in their OWN row below, never
          overlaid on the photo itself. */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl"
        style={{ backgroundColor: "#F2EFE8" }}
      >
        <Image
          src={unsplash(card.photoId, 480)}
          alt={card.imageAlt}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-[15px] font-extrabold tracking-[-0.02em] text-[#15140F]">
          {card.name}
        </p>
        <p className={`text-[12px] font-normal leading-[1.5] ${MUTED_TEXT}`}>{card.aiTag}</p>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span className={`inline-flex items-center gap-1 rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT} px-2 py-0.5 text-[11px] font-semibold tabular-nums`}>
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {card.matchPercent}% match
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
          <BadgeCheck className={`h-3 w-3 ${ACCENT_TEXT}`} aria-hidden="true" />
          Grade {card.conditionGrade} &middot; {card.conditionLabel}
        </span>
        {card.verification === "verified" ? (
          <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
            <ShieldCheck className={`h-3 w-3 ${ACCENT_TEXT}`} aria-hidden="true" />
            Verified seller
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold text-[#55524C]" style={{ borderColor: "#E4DFD4" }}>
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            Verification in review
          </span>
        )}
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
          &minus;{discount}% off retail
        </span>
      </div>

      <p className="text-[14px] font-extrabold tabular-nums text-[#15140F]">
        <span className={`${MUTED_TEXT} mr-1.5 font-normal line-through`}>{formatUsd(card.retailPrice)}</span>
        {formatUsd(card.listedPrice)}
      </p>
    </article>
  );
}

export function ProductPreview() {
  const [filter, setFilter] = useState<(typeof PREVIEW_FILTERS)[number]["id"]>("all");
  const groupId = useId();
  const visible = PREVIEW_CARDS.filter((c) => filter === "all" || c.category === filter);

  return (
    <section id="preview" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <p className={`${EYEBROW} ${ACCENT_TEXT}`}>Recently verified</p>
          <h2
            className="mt-3 text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-extrabold tracking-[-0.02em] text-[#15140F] [font-family:var(--font-display-grotesk)]"
          >
            The same engine, checking three very different claims
          </h2>
          <p className={`${PROSE_460} mt-3 text-[15px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
            Every listing on repick carries the same four tags: match score, condition grade,
            seller verification, and discount against retail.
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-7">
          <div id={groupId} className="sr-only">
            Filter listings by category
          </div>
          <div role="group" aria-labelledby={groupId} className="flex flex-wrap gap-2">
            {PREVIEW_FILTERS.map((f) => {
              const active = f.id === filter;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                    active
                      ? `${ACCENT_FILL} ${ON_ACCENT_TEXT} border-transparent ${FOCUS_RING_ON_ACCENT}`
                      : `border-[#E4DFD4] bg-white text-[#15140F] hover:border-[#A8430F] ${FOCUS_RING}`
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((card, i) => (
            <Reveal key={card.id} delay={i * 0.06} className="h-full min-w-0">
              <Card card={card} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
