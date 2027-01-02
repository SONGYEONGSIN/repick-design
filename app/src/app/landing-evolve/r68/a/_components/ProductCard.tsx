"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { GradeBadge, VerifiedBadge, DiscountBadge, MatchScoreTag, ReasoningTags } from "./Badges";
import { formatPrice, type ScoredListing } from "../data";

/**
 * The full card: a reserved, fixed-aspect image container with its own background color (so a
 * slow or failed photo load never collapses the layout or lets default alt text drift into a
 * badge), then a badges row placed entirely below/beside the photo — never overlaid on top of
 * it. The AI-match-reasoning tags double as the thing a different search query actually changes.
 */
export function ProductCard({ listing: l }: { listing: ScoredListing }) {
  const [open, setOpen] = useState(false);
  const reasonId = useId();
  const matchedCount = l.matchedTokens.length;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121218]">
      <div className="relative aspect-[4/3] w-full bg-[#1C1C24]">
        <Image
          src={`${l.image}?auto=format&fit=crop&w=640&q=70`}
          alt={l.imageAlt}
          fill
          sizes="(min-width: 1024px) 320px, 45vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">{l.brand}</p>
          <h3 className="text-[16px] font-extrabold leading-tight tracking-[-0.02em] text-white">{l.name}</h3>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[15px] font-extrabold tracking-[0.12em] text-white">
            {formatPrice(l.price)}
          </span>
          <span className="font-mono text-[12px] font-normal tracking-[0.12em] text-[#A1A1AA] line-through">
            {formatPrice(l.retailPrice)}
          </span>
        </div>

        <ReasoningTags listing={l} />

        <div className="flex flex-wrap items-center gap-1.5">
          <MatchScoreTag score={l.score} />
          <GradeBadge grade={l.grade} />
          {l.verified && <VerifiedBadge />}
          <DiscountBadge discount={l.discount} />
        </div>

        <div className="mt-auto pt-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={reasonId}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1 py-1.5 text-[12px] font-semibold tracking-[0.02em] text-[#2DD4BF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
          >
            {open ? "Hide condition note" : "Why this matched"}
            <ChevronDown
              aria-hidden="true"
              className={"size-3.5 transition-transform duration-200 motion-reduce:transition-none" + (open ? " rotate-180" : "")}
            />
          </button>
          <div id={reasonId} hidden={!open} className="mt-2 text-[13px] font-normal leading-[1.6] text-[#A1A1AA]">
            <p>{l.note}</p>
            <p className="mt-1.5">
              {matchedCount > 0
                ? `Matched on: ${l.matchedTokens.join(", ")}.`
                : "No word in your search hit this listing's tags — it's only here on its baseline score."}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
